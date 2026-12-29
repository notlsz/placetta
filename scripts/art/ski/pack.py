"""Packs her pictures and the lion's into one file and writes into site/snow.js where each is in it. The file is named by what is in it
(run-<mark>.webp): browsers keep a picture for a day and more, and a new script with an old picture would draw half a hat.
Run: python3 pack.py <folder of pictures> <lion.png> <site/img/snow> <site/snow.js>"""
import sys, glob, hashlib, math, os, re
from PIL import Image
U = 56; UNITS = 3.9; src, lion, out = sys.argv[1:4]
fs = sorted(glob.glob(src + "/*.png")) + [lion]; el = math.radians(9); dist = UNITS / 2 / (18 / 120); MID = 1.22
ims, F = [], []
for f in fs:
    im = Image.open(f).convert("RGBA"); n = im.width; k = U * UNITS / n; ax, ay = n / 2, n / 2 + MID * math.cos(el) * dist / (dist + MID * math.sin(el)) * n / UNITS
    m = im.resize((round(n * k),) * 2, Image.LANCZOS); b = m.getchannel("A").point(lambda v: 255 if v > 6 else 0).getbbox(); b = (max(0, b[0] - 1), max(0, b[1] - 1), min(m.width, b[2] + 1), min(m.height, b[3] + 1)); ims.append(m.crop(b)); F.append([0, 0, b[2] - b[0], b[3] - b[1], round(b[0] - ax * k, 1), round(b[1] - ay * k, 1)])
W = 1536; order = sorted(range(len(ims)), key=lambda i: -ims[i].height); x = y = row = 0
for i in order:
    w, h = ims[i].size
    if x + w + 1 > W: x = 0; y += row + 1; row = 0
    F[i][0], F[i][1] = x, y; x += w + 1; row = max(row, h)
a = Image.new("RGBA", (W, y + row), (0, 0, 0, 0))
for i, m in enumerate(ims): a.paste(m, (F[i][0], F[i][1]))
tmp = f"{out}/new.webp"; a.save(tmp, quality=64, method=6, alpha_quality=68); mark = hashlib.sha256(open(tmp, "rb").read()).hexdigest()[:6]
line = "[" + ",".join("[" + ",".join(str(int(v)) if v == int(v) else str(v) for v in f) + "]" for f in F) + "]"; print(a.size, os.path.getsize(tmp), len(F), len(line), mark)
[os.remove(f) for f in glob.glob(f"{out}/run-*.webp")]; os.rename(tmp, f"{out}/run-{mark}.webp"); p = sys.argv[4]; s = open(p).read()
for what, by in ((r"/\*U\*/.*?/\*\*/", f"/*U*/{U}/**/"), (r"/\*F\*/.*?/\*\*/", "/*F*/" + line + "/**/"), (r"/img/snow/[a-z0-9-]+\.webp", f"/img/snow/run-{mark}.webp")): s, n = re.subn(what, lambda m: by, s, count=1); assert n == 1, what
open(p, "w").write(s)
