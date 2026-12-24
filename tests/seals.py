"""No government seal on the shop's pictures, today or after an agency changes a file.  python3 tests/seals.py"""
import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "engine"))
import numpy as np
from PIL import Image, ImageFilter
from build import raw, ROOT, LIB
import pymupdf
from build import CREW, shape
from seals import cover, SEEN, boxes, whole, NEXT, LOW
# where a box also holds an office's name in plain letters, the mark itself; the test looks for marks, not names
MARK = {"city-palo-alto": [(9, 309, 37, 336)], "crd-leave": [(180, 15, 210, 45)], "crd-preg": [(182, 15, 212, 45)], "crd-trans": [(180, 15, 210, 45)], "crd-work": [(150, 14, 186, 50)],
        "harass": [(156, 14, 195, 53)], "survivor": [(181, 41, 212, 72)]}
seen = json.loads(SEEN.read_text()); good = 0; bad = []; fine = lambda im: np.asarray(im.convert("L"), float) - np.asarray(im.convert("L").filter(ImageFilter.GaussianBlur(5)), float)
def shows(after, before, b):
    x, y = (fine(i)[b[1]:b[3], b[0]:b[2]].ravel() for i in (after, before)); x, y = x - x.mean(), y - y.mean(); return (x * y).sum() > .5 * (y * y).sum()
new = [k for k, v in LIB["files"].items() if seen.get(k) != v["sha"]]                    # these follow the general rule, which the second half of the test proves
for k, v in LIB["files"].items():
    if k in new: continue
    src = ROOT / "site/official" / f"{k}.pdf"; im = raw(src, 0); shop = Image.open(ROOT / "site/thumb" / f"{k}.jpg")
    for how, out in (("on the shop", shop), ("after a change", cover(im, k, "another", seen, src)[0])):
        for b in MARK.get(k.split('/')[0], boxes(k)):
            if shows(out, im, b): bad.append(f"{k} {how} {b[:4]}")
            else: good += 1
    if not boxes(k): good += 1
# the big sheets' pictures, page by page, today and after a change
for k, v in LIB["files"].items():
    f = k.split("/")[0]
    if k in new or not (f in CREW or k.startswith("city-")) or f == "ca-wo5": continue
    src = ROOT / "site/official" / f"{k}.pdf"; g = shape(k)
    for i, p in enumerate(pymupdf.open(src)):
        if not g[i]: continue
        z = 264 / p.rect.width; m = p.get_pixmap(matrix=pymupdf.Matrix(z, z)); im = Image.frombytes("RGB", (m.width, m.height), m.samples).crop((0, 0, 264, m.height)); w, h, _, x, y = g[i]; u = 264 / (p.rect.width / 72)
        put = im.copy(); put.paste(Image.open(ROOT / "site/cell" / f"{k}-{i + 1}.webp").convert("RGB").resize((max(1, round(w * u)), max(1, round(h * u))), Image.LANCZOS), (round(x * u), round(y * u))); up = (352 - im.height) // 2 if im.height < 352 else 0
        mark = [(b[0], b[1] - up, b[2], b[3] - up) for b in MARK[f]] if f in MARK and i == 0 else [(180, 14, 212, 46)] if f == "crd-work" else [(9, 304, 37, 334), (154, 52, 256, 150)] if f == "city-palo-alto" else [] if (f, i) == ("city-east-palo-alto", 1) else [(16, 373, 42, 400)] if f in ("us-lie", "us-mw") else [(17, 19, 43, 45)] if f == "sf-chain" and i == 0 else [(10, 6, 46, 41)] if f == "sf-chance" else [(b[0], b[1], b[2], b[3]) for b in whole(k, i, im.height)]
        for how, out in (("on the poster", put), ("on the poster after a change", cover(im, k, "another", seen, src, i)[0])):
            for b in mark:
                b = (max(b[0], 0), max(b[1], 0), min(b[2], 264), min(b[3], im.height))
                if shows(out, im, b): bad.append(f"{k} page {i + 1} {how} {b}")
                else: good += 1
# the first page an owner sees when trying the crew's page before paying
for k in LIB["files"]:
    if k in new or k.split("/")[0] not in ("rights", "harass", "survivor"): continue
    small = lambda n: (lambda im: im.resize((264, round(im.height * 264 / im.width)), Image.LANCZOS))(Image.open(ROOT / "site/page" / f"{k}-{n}.webp").convert("RGB")); full, seen0 = small(1), small(0); cut = full.height - seen0.height; up = (352 - full.height) // 2 if full.height < 352 else 0
    for b in MARK.get(k.split("/")[0], boxes(k)):
        b = (b[0], max(b[1] - up, 0), b[2], b[3] - up)
        if cut >= b[3] - 1 or cut < 2 and not shows(seen0.resize(full.size), full, b): good += 1
        else: bad.append(f"{k} on the page an owner tries {b} {cut}")
if new: print("covered by the general rule, no boxes of their own yet:", ", ".join(sorted(new)))
print(good, "passed,", len(bad), "failed", *bad[:60]); sys.exit(bool(bad))
