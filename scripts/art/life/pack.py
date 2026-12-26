"""Each object trimmed to itself and set in the same square, standing on the same line. Run: python3 pack.py <folder> <out folder>"""
import sys, os
from PIL import Image
src, out = sys.argv[1:3]; N = 240
for f in sorted(os.listdir(src)):
    if not f.endswith(".png"): continue
    im = Image.open(f"{src}/{f}").convert("RGBA"); b = im.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox(); m = im.crop(b); k = min(N * .98 / m.width, N * .96 / m.height); m = m.resize((round(m.width * k), round(m.height * k)), Image.LANCZOS)
    o = Image.new("RGBA", (N, N), (0, 0, 0, 0)); o.paste(m, ((N - m.width) // 2, N - m.height - 2)); p = f"{out}/{f[:-4]}.webp"; o.save(p, quality=84, method=6, alpha_quality=90); print(f, os.path.getsize(p))
