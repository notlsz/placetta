"""finished renders -> site/art/*.webp"""
import numpy as np
from PIL import Image
O = "/home/claude/art/out/"; D = "/home/claude/pnf/site/art/"
def soft(im, edge):                                                        # shadows fade out before the picture's edge
    a = np.asarray(im).astype(float).copy(); h, w = a.shape[:2]; y, x = np.mgrid[:h, :w]; d = np.minimum(np.minimum(x, w - 1 - x), np.minimum(y, h - 1 - y)) / edge; f = np.clip(d, 0, 1); f = f * f * (3 - 2 * f); a[..., 3] = np.where(a[..., 3] > 250, a[..., 3], a[..., 3] * f); return Image.fromarray(a.astype("uint8"))
def save(im, name, w, q=82): im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS); im.save(D + name, "WEBP", quality=q, method=6, alpha_quality=90); print(name, im.size)
for n in ("egg", "chili", "lime", "dumpling"): save(soft(Image.open(O + n + ".png"), 60), n + ".webp", 210)
import os
if os.path.exists(O + "strike.png"): im = Image.open(O + "strike.png"); save(im.crop(im.getbbox()), "strike.webp", 1100)
w = Image.open(O + "wok.png"); w = w.crop((60, 50, 1500, 1175)); save(w, "wok.webp", 1300, 80); save(w, "wok-s.webp", 760, 78)
if os.path.exists(O + "rolls.png"): save(soft(Image.open(O + "rolls.png"), 230), "rolls.webp", 1200)
if os.path.exists(O + "room.png"): r = Image.open(O + "room.png").convert("RGB"); save(r, "room.webp", 1800, 80); save(r, "room-s.webp", 1000, 76)

if os.path.exists(O + "cooker.png"):
    def fade(im, edge):                                                    # only the shadow fades out toward the picture's edge, never the object
        a = np.asarray(im).astype(float).copy(); h, w = a.shape[:2]; y, x = np.mgrid[:h, :w]; d = np.clip(np.minimum(np.minimum(x, w - 1 - x), np.minimum(y, h - 1 - y)) / edge, 0, 1); f = d * d * (3 - 2 * d); lum = a[..., :3].max(2); sh = (lum < 12) & (a[..., 3] < 250); a[..., 3] = np.where(sh, a[..., 3] * f, a[..., 3]); a[..., 3][a[..., 3] < 3] = 0; return Image.fromarray(a.astype("uint8"))
    c = fade(Image.open(O + "cooker.png"), 330); save(c, "cooker.webp", 1200, 84); save(c, "cooker-s.webp", 640, 82); q = c.crop((120, 560, 1120, 1360)); W = Image.new("RGBA", (1000, 1000), (0, 0, 0, 0)); W.paste(q, (0, 110)); save(W, "cooker-i.webp", 280, 84)
    for f in sorted(os.listdir(O + "tr")): im = fade(Image.open(O + "tr/" + f), 200); save(im, f[:-4] + ".webp", 840, 84); bx = np.argwhere((np.asarray(im)[..., 3] > 200)); y0, x0 = bx.min(0); y1, x1 = bx.max(0); r = max(y1 - y0, x1 - x0) * .56; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; im2 = Image.new("RGBA", (int(2 * r),) * 2, (0, 0, 0, 0)); im2.paste(im, (int(r - cx), int(r - cy))); save(im2, f[:-4] + "-i.webp", 280, 84)
