"""The site's pictures: python3 pack.py <folder of PNGs> <site/img/3d> [side] [names…] for the things, and
python3 pack.py <folder of PNGs> <site/img/places> wide [names…] for the places, at 1320 and 680. The shadow is thinned and let go before the edge,
so no picture shows where it was cut; a thing's is let go by its distance from the thing (soft), so none stands on a grey square.

python3 pack.py <folder of PNGs> src/ob.webp app: the app's one picture of them all, seven by seven, in the order of OBS (src/obs.ts). What the folder
doesn't hold is taken from site/img/3d, and what isn't there either from the app's picture as it stands.
python3 pack.py site/img/3d site/img/3d soft: the things already packed, softened where they lie."""
import sys, os, glob
import numpy as np
from PIL import Image, ImageFilter
def soft(im):
    """The shadow ends as it gets further from the thing, following its outline. Let go only at the picture's edge, a wide one (the bowl's, the time
    clock's) stood on a grey square, and in the app, where a thing not done yet is in clay, the square showed more than the thing (2026-12-27)."""
    a = np.asarray(im.convert("RGBA")).astype(np.float32); A = a[..., 3] / 255; dark = a[..., :3].max(2); s = np.clip((60 - dark) / 40, 0, 1) * np.clip((.93 - A) / .12, 0, 1)
    thing = Image.fromarray((((A > .9) | ((dark > 70) & (A > .35))) * 255).astype(np.uint8)); near = np.clip(np.asarray(thing.filter(ImageFilter.GaussianBlur(.05 * im.width))).astype(np.float32) / 127.5, 0, 1)
    a[..., 3] *= 1 - s * (1 - near * near * (3 - 2 * near)); return Image.fromarray(a.round().astype(np.uint8), "RGBA")
if sys.argv[3:4] == ["soft"]:
    for p in sorted(glob.glob(sys.argv[1] + "/*.webp")):
        im = Image.open(p)
        if im.size == (320, 320): soft(im).save(f"{sys.argv[2]}/{os.path.basename(p)}", quality=90, alpha_quality=92, method=6)
if sys.argv[3:4] == ["app"]:
    import re
    root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".."); body = open(root + "/src/obs.ts").read(); order = re.findall(r'"(\w+)"', body[body.index("export const OBS = ["):body.index("] as const")]); N, S = 7, 160
    assert len(order) == N * N, len(order); sheet = Image.new("RGBA", (N * S, N * S), (0, 0, 0, 0)); was = Image.open(sys.argv[2]).convert("RGBA") if os.path.exists(sys.argv[2]) else None
    def cut(k):
        p, q = f"{sys.argv[1]}/{k}.png", f"{root}/site/img/3d/{k}.webp"
        if not os.path.exists(p) and os.path.exists(q) and Image.open(q).size == (320, 320): return Image.open(q).convert("RGBA")
        if not os.path.exists(p): i = order.index(k); return soft(was.crop((i % N * S, i // N * S, i % N * S + S, i // N * S + S)))
        a = np.asarray(Image.open(p).convert("RGBA")).astype(np.float32); h, w = a.shape[:2]; A = a[..., 3] / 255; dark = a[..., :3].max(2); s = np.clip((40 - dark) / 40, 0, 1) * np.clip((.93 - A) / .12, 0, 1); yy, xx = np.mgrid[0:h, 0:w]
        e = np.clip(np.minimum.reduce([xx, yy, w - 1 - xx, h - 1 - yy]) / w / .11, 0, 1); a[..., 3] = 255 * A * (1 - s * (1 - .6 * e * e * (3 - 2 * e))); return soft(Image.fromarray(a.astype(np.uint8), "RGBA"))
    for i, k in enumerate(order): im = cut(k); im.thumbnail((S - 2, S - 2), Image.LANCZOS); sheet.paste(im, (i % N * S + (S - im.width) // 2, i // N * S + (S - im.height) // 2))
    sheet.save(sys.argv[2], quality=84, alpha_quality=88, method=6); print(os.path.getsize(sys.argv[2]) // 1024, "KB,", len(order), "things"); sys.exit()
src, out, names = sys.argv[1], sys.argv[2], sys.argv[4:]; wide = sys.argv[3:4] == ["wide"]; side = 320 if wide or len(sys.argv) < 4 or sys.argv[3] == "soft" else int(sys.argv[3]); os.makedirs(out, exist_ok=True)
for p in sorted(glob.glob(src + "/*.png")):
    k = os.path.basename(p)[:-4]
    if names and k not in names: continue
    a = np.asarray(Image.open(p).convert("RGBA")).astype(np.float32); h, w = a.shape[:2]; A = a[..., 3] / 255; dark = a[..., :3].max(2)
    # what is only shadow: black, and not solid; the thing itself is left alone. Under a place's base it is all but solid, and showed as a black line
    s = np.clip(((90 - dark) / 40 if wide else (40 - dark) / 40), 0, 1) * np.clip(((.995 - A) / .03 if wide else (.93 - A) / .12), 0, 1); yy, xx = np.mgrid[0:h, 0:w]; e = np.minimum.reduce([xx, yy, w - 1 - xx, h - 1 - yy]) / w; e = np.clip(e / (.05 if wide else .11), 0, 1); e = e * e * (3 - 2 * e)
    a[..., 3] = 255 * A * (1 - s * (1 - (.3 if wide else .6) * e)); im = Image.fromarray(a.astype(np.uint8), "RGBA"); im = im if wide else soft(im)
    for name, W, H, q in ([(k, 1320, round(1320 * h / w), 84), (k + "-680", 680, round(680 * h / w), 82)] if wide else [(k, side, round(side * h / w), 88)]): im.resize((W, H), Image.LANCZOS).save(f"{out}/{name}.webp", quality=q, alpha_quality=92, method=6)
print(sum(os.path.getsize(f) for f in glob.glob(out + "/*.webp")) // 1024, "KB,", len(glob.glob(out + "/*.webp")), "pictures")

# the phone that the sign opens asks for one picture, not eleven: who's here, in the order of KINDS (src/door/data.ts)
WHO = ["siren", "noodles", "truck", "hardhat", "clock", "caution", "wine", "passport", "cap", "envelope", "door"]
if not wide and side == 320 and all(os.path.exists(f"{out}/{k}.webp") for k in WHO):
    row = Image.new("RGBA", (128 * len(WHO), 128), (0, 0, 0, 0))
    for i, k in enumerate(WHO): row.paste(Image.open(f"{out}/{k}.webp").convert("RGBA").resize((128, 128), Image.LANCZOS), (i * 128, 0))
    row.save(f"{out}/who.webp", quality=86, alpha_quality=90, method=6)
