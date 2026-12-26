"""Packs her pictures and the lion's into site/img/snow/ski.webp and prints the line site/snow.js knows them by.
Run: python3 pack.py <folder of pictures> <lion.png> <out.webp> [snow.js]"""
import sys, glob, math, re
from PIL import Image
U = 44; UNITS = 3.9; src, lion, out = sys.argv[1:4]
fs = sorted(glob.glob(src + "/*.png")) + [lion]; el = math.radians(9); dist = UNITS / 2 / (18 / 120); MID = 1.22
ims, F = [], []
for f in fs:
    im = Image.open(f).convert("RGBA"); n = im.width; k = U * UNITS / n; ax, ay = n / 2, n / 2 + MID * math.cos(el) * dist / (dist + MID * math.sin(el)) * n / UNITS
    m = im.resize((round(n * k),) * 2, Image.LANCZOS); b = m.getchannel("A").point(lambda v: 255 if v > 6 else 0).getbbox(); b = (max(0, b[0] - 1), max(0, b[1] - 1), min(m.width, b[2] + 1), min(m.height, b[3] + 1)); ims.append(m.crop(b)); F.append([0, 0, b[2] - b[0], b[3] - b[1], round(b[0] - ax * k, 1), round(b[1] - ay * k, 1)])
W = 1024; order = sorted(range(len(ims)), key=lambda i: -ims[i].height); x = y = row = 0
for i in order:
    w, h = ims[i].size
    if x + w + 1 > W: x = 0; y += row + 1; row = 0
    F[i][0], F[i][1] = x, y; x += w + 1; row = max(row, h)
a = Image.new("RGBA", (W, y + row), (0, 0, 0, 0))
for i, m in enumerate(ims): a.paste(m, (F[i][0], F[i][1]))
a.save(out, quality=64, method=6, alpha_quality=70); import os
line = "[" + ",".join("[" + ",".join(str(int(v)) if v == int(v) else str(v) for v in f) + "]" for f in F) + "]"; print(a.size, os.path.getsize(out), len(F), len(line))
if len(sys.argv) > 4: p = sys.argv[4]; s = open(p).read(); s = re.sub(r"/\*U\*/.*?/\*\*/", lambda m: f"/*U*/{U}/**/", s, count=1); s = re.sub(r"/\*F\*/.*?/\*\*/", lambda m: "/*F*/" + line + "/**/", s, count=1); open(p, "w").write(s)
