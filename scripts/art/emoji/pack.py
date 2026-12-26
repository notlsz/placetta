"""The site's pictures: python3 pack.py <folder of PNGs> <site/img/3d> [side] [names…] for the things, and
python3 pack.py <folder of PNGs> <site/img/places> wide [names…] for the places, at 1320 and 680. The shadow is thinned and let go before the edge,
so no picture shows where it was cut."""
import sys, os, glob
import numpy as np
from PIL import Image
src, out, names = sys.argv[1], sys.argv[2], sys.argv[4:]; wide = sys.argv[3:4] == ["wide"]; side = 320 if wide or len(sys.argv) < 4 else int(sys.argv[3]); os.makedirs(out, exist_ok=True)
for p in sorted(glob.glob(src + "/*.png")):
    k = os.path.basename(p)[:-4]
    if names and k not in names: continue
    a = np.asarray(Image.open(p).convert("RGBA")).astype(np.float32); h, w = a.shape[:2]; A = a[..., 3] / 255; dark = a[..., :3].max(2)
    # what is only shadow: black, and not solid; the thing itself is left alone. Under a place's base it is all but solid, and showed as a black line
    s = np.clip(((90 - dark) / 40 if wide else (40 - dark) / 40), 0, 1) * np.clip(((.995 - A) / .03 if wide else (.93 - A) / .12), 0, 1); yy, xx = np.mgrid[0:h, 0:w]; e = np.minimum.reduce([xx, yy, w - 1 - xx, h - 1 - yy]) / w; e = np.clip(e / (.05 if wide else .11), 0, 1); e = e * e * (3 - 2 * e)
    a[..., 3] = 255 * A * (1 - s * (1 - (.3 if wide else .6) * e)); im = Image.fromarray(a.astype(np.uint8), "RGBA")
    for name, W, H, q in ([(k, 1320, round(1320 * h / w), 84), (k + "-680", 680, round(680 * h / w), 82)] if wide else [(k, side, round(side * h / w), 88)]): im.resize((W, H), Image.LANCZOS).save(f"{out}/{name}.webp", quality=q, alpha_quality=92, method=6)
print(sum(os.path.getsize(f) for f in glob.glob(out + "/*.webp")) // 1024, "KB,", len(glob.glob(out + "/*.webp")), "pictures")

# the phone that the sign opens asks for one picture, not eleven: who's here, in the order of KINDS (src/door/data.ts)
WHO = ["siren", "noodles", "truck", "hardhat", "clock", "caution", "wine", "passport", "cap", "envelope", "door"]
if not wide and side == 320 and all(os.path.exists(f"{out}/{k}.webp") for k in WHO):
    row = Image.new("RGBA", (128 * len(WHO), 128), (0, 0, 0, 0))
    for i, k in enumerate(WHO): row.paste(Image.open(f"{out}/{k}.webp").convert("RGBA").resize((128, 128), Image.LANCZOS), (i * 128, 0))
    row.save(f"{out}/who.webp", quality=86, alpha_quality=90, method=6)
